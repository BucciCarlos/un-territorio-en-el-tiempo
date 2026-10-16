/**
 * Soporte para LOCALIZACIONES HISTÓRICAS (Fase 7A): el contrato de datos y su validación, SIN datos.
 *
 * Una localización es un lugar del relato (una ciudad, un sitio, una región) con una o varias HIPÓTESIS de dónde estuvo. Cada hipótesis dice de
 * qué clase es, qué la respalda (fuentes con su licencia), qué incertidumbre tiene y en qué estado está su revisión. Así pueden convivir:
 *   · un sitio verificado (coordenada comprobada por una fuente y confirmada por una persona),
 *   · una coordenada propuesta (candidata, aún sin comprobar),
 *   · una región aproximada (una descripción territorial, no un punto),
 *   · un lugar de emplazamiento desconocido (se nombra, no se ubica) y
 *   · varias hipótesis rivales sobre el mismo lugar.
 *
 * Reglas de honestidad (las hace cumplir `validatePlaces`): no existe coordenada sin fuente ni licencia; una coordenada que no es un sitio verificado
 * declara su incertidumbre; una región no lleva un punto; un lugar desconocido no lleva coordenadas; solo una hipótesis puede estar «verificada»;
 * nada se aprueba por sí mismo: el estado editorial lo escribe una persona.
 *
 * No hay datos aquí: el catálogo (`manifest.files.places`) no existe todavía y la compilación pública rechaza cualquier catálogo de localizaciones
 * hasta que se defina su unidad de aprobación. Los datos pendientes (p. ej. Ciudad del Barco) los incorporará una fase posterior, tras revisión del autor.
 */
export type PlaceHypothesisKind = 'sitio_verificado' | 'coordenada_propuesta' | 'region_aproximada' | 'emplazamiento_desconocido';
export type HypothesisStatus = 'verificada' | 'propuesta' | 'en_disputa' | 'descartada';
export type PlaceReviewStatus = 'sin_revisar' | 'revisada_por_el_autor';

export interface PlaceSource {
  id: string;
  /** Cita legible de la fuente. */
  cita: string;
  url?: string;
  /** Licencia o condición de reutilización de ESA fuente (o `sin_licencia_declarada`: se cita, no se reproduce). */
  licencia: string;
  /** Qué aporta a la hipótesis: p. ej. «descripción textual», «coordenada», «excavación». */
  aporta: string;
}

export interface PlaceHypothesis {
  id: string;
  kind: PlaceHypothesisKind;
  status: HypothesisStatus;
  /** [lon, lat] en grados decimales. Solo en `sitio_verificado` y `coordenada_propuesta`. */
  coordinates?: [number, number];
  /** Radio de incertidumbre en metros (obligatorio en `coordenada_propuesta`; en `sitio_verificado`, el error certificado si lo hay). */
  uncertaintyMeters?: number;
  /** Descripción del ámbito (obligatoria en `region_aproximada`); sin punto ni polígono. */
  regionDescription?: string;
  /** Por qué no se sabe dónde estuvo (obligatorio en `emplazamiento_desconocido`). */
  unknownReason?: string;
  /** Razonamiento de la hipótesis: de dónde sale y qué no permite concluir. */
  reasoning: string;
  sources: PlaceSource[];
  /** Quién verificó (solo `sitio_verificado`): una persona, nunca una herramienta. */
  verifiedBy?: string;
  review: PlaceReviewStatus;
}

export interface HistoricalPlace {
  id: string;
  name: string;
  /** Escenas del relato junto a las que se consulta. */
  sceneIds: string[];
  hypotheses: PlaceHypothesis[];
}

export interface PlacesPackage {
  schemaVersion: 1;
  status: 'localizaciones_en_revision_local';
  publicable: false;
  publicationApproved: false;
  places: HistoricalPlace[];
}

const KINDS: PlaceHypothesisKind[] = ['sitio_verificado', 'coordenada_propuesta', 'region_aproximada', 'emplazamiento_desconocido'];
const STATUSES: HypothesisStatus[] = ['verificada', 'propuesta', 'en_disputa', 'descartada'];
const isCoord = (c: unknown): c is [number, number] => Array.isArray(c) && c.length === 2 && Number.isFinite(c[0]) && Number.isFinite(c[1]) && Math.abs(c[0] as number) <= 180 && Math.abs(c[1] as number) <= 90;

/** Verifica el contrato de las localizaciones. Devuelve la lista de problemas (vacía = correcta). */
export function validatePlaces(pkg: unknown): string[] {
  const out: string[] = [];
  const p = pkg as Partial<PlacesPackage> | null;
  if (!p || typeof p !== 'object') return ['El catálogo de localizaciones no es un objeto.'];
  if (p.schemaVersion !== 1) out.push('schemaVersion debe ser 1.');
  if (p.status !== 'localizaciones_en_revision_local' || p.publicable !== false || p.publicationApproved !== false) out.push('El catálogo debe declararse en revisión local, no publicable y no aprobado.');
  if (!Array.isArray(p.places)) return [...out, 'Falta la lista «places».'];
  const placeIds = new Set<string>();
  for (const pl of p.places) {
    const w = `lugar ${pl?.id ?? '?'}`;
    if (!pl?.id || placeIds.has(pl.id)) out.push(`${w}: id ausente o repetido.`);
    placeIds.add(pl?.id);
    if (!pl?.name?.trim()) out.push(`${w}: falta el nombre.`);
    if (!Array.isArray(pl?.sceneIds)) out.push(`${w}: falta sceneIds.`);
    if (!Array.isArray(pl?.hypotheses) || pl.hypotheses.length === 0) { out.push(`${w}: necesita al menos una hipótesis.`); continue; }
    const hyIds = new Set<string>();
    let verified = 0;
    for (const h of pl.hypotheses) {
      const hw = `${w} / ${h?.id ?? '?'}`;
      if (!h?.id || hyIds.has(h.id)) out.push(`${hw}: id ausente o repetido.`);
      hyIds.add(h?.id);
      if (!KINDS.includes(h?.kind)) { out.push(`${hw}: clase desconocida.`); continue; }
      if (!STATUSES.includes(h.status)) out.push(`${hw}: estado desconocido.`);
      if (!h.reasoning?.trim()) out.push(`${hw}: falta el razonamiento.`);
      if (!Array.isArray(h.sources) || h.sources.length === 0) out.push(`${hw}: ninguna hipótesis existe sin fuente.`);
      for (const s of h.sources ?? []) if (!s?.id || !s.cita?.trim() || !s.licencia?.trim() || !s.aporta?.trim()) out.push(`${hw}: cada fuente lleva id, cita, licencia y qué aporta.`);
      const hasCoord = h.coordinates !== undefined;
      if (hasCoord && !isCoord(h.coordinates)) out.push(`${hw}: coordenada inválida.`);
      if (h.kind === 'sitio_verificado') {
        if (!hasCoord) out.push(`${hw}: un sitio verificado lleva coordenada.`);
        if (h.status !== 'verificada') out.push(`${hw}: un sitio verificado debe tener estado «verificada».`);
        if (!h.verifiedBy?.trim() || h.review !== 'revisada_por_el_autor') out.push(`${hw}: la verificación la hace una persona (verifiedBy) y la revisa el autor.`);
        if (!h.sources?.some((s) => s.url?.trim())) out.push(`${hw}: un sitio verificado cita al menos una fuente con URL verificable.`);
      }
      if (h.kind === 'coordenada_propuesta') {
        if (!hasCoord) out.push(`${hw}: una coordenada propuesta lleva coordenada.`);
        if (!(typeof h.uncertaintyMeters === 'number' && h.uncertaintyMeters > 0)) out.push(`${hw}: una coordenada propuesta declara su incertidumbre en metros.`);
        if (h.status === 'verificada') out.push(`${hw}: una coordenada propuesta no puede estar «verificada»: debe pasar a sitio verificado con una persona que lo verifique.`);
      }
      if (h.kind === 'region_aproximada') {
        if (hasCoord) out.push(`${hw}: una región aproximada no lleva punto: es un ámbito, no una ubicación.`);
        if (!h.regionDescription?.trim()) out.push(`${hw}: una región aproximada se describe con palabras.`);
        if (h.status === 'verificada') out.push(`${hw}: una región aproximada no se «verifica» como punto.`);
      }
      if (h.kind === 'emplazamiento_desconocido') {
        if (hasCoord || h.uncertaintyMeters !== undefined) out.push(`${hw}: un emplazamiento desconocido no lleva coordenadas ni radio.`);
        if (!h.unknownReason?.trim()) out.push(`${hw}: explicar por qué no se conoce el emplazamiento.`);
        if (h.status === 'verificada') out.push(`${hw}: un emplazamiento desconocido no puede estar «verificado».`);
      }
      if (h.status === 'verificada') verified++;
      if (h.review === 'revisada_por_el_autor' && !h.verifiedBy?.trim() && h.kind === 'sitio_verificado') out.push(`${hw}: revisión sin responsable.`);
    }
    if (verified > 1) out.push(`${w}: solo una hipótesis puede estar «verificada».`);
    if (verified === 1 && pl.hypotheses.some((h) => h.status === 'propuesta' || h.status === 'en_disputa') ) out.push(`${w}: si una hipótesis está verificada, las demás deben figurar «descartada».`);
  }
  return out;
}

/** Cómo se representaría cada hipótesis en el mapa (sin geometrías inventadas): el trazado lo decide la clase, nunca el dato libre. */
export interface PlaceGlyph {
  placeId: string;
  hypothesisId: string;
  name: string;
  kind: PlaceHypothesisKind;
  status: HypothesisStatus;
  /** Dónde se dibuja; `null` si la clase no se ubica en el mapa (región o desconocido: se lista, no se dibuja). */
  at: [number, number] | null;
  /** Radio de incertidumbre en metros, solo si la fuente lo declara. */
  uncertaintyMeters: number | null;
}

export function placeGlyphs(pkg: PlacesPackage | undefined, sceneId: string | null): PlaceGlyph[] {
  if (!pkg || !sceneId) return [];
  return pkg.places
    .filter((pl) => pl.sceneIds.includes(sceneId))
    .flatMap((pl) =>
      pl.hypotheses
        .filter((h) => h.status !== 'descartada')
        .map((h) => ({
          placeId: pl.id,
          hypothesisId: h.id,
          name: pl.name,
          kind: h.kind,
          status: h.status,
          at: (h.kind === 'sitio_verificado' || h.kind === 'coordenada_propuesta') && h.coordinates ? h.coordinates : null,
          uncertaintyMeters: h.kind === 'coordenada_propuesta' || h.kind === 'sitio_verificado' ? h.uncertaintyMeters ?? null : null,
        })),
    );
}
